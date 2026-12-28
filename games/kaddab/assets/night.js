// The café after midnight: one lamp over the table, the rest is nearly dark.
import * as THREE from './three.js';

// boards with rings, scratches and the marks of a thousand tea glasses
function boards(size = 1024) {
  const c = Object.assign(document.createElement('canvas'), { width: size, height: size }), x = c.getContext('2d');
  let n = 7;
  const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  x.fillStyle = '#4a2512';
  x.fillRect(0, 0, size, size);
  const wide = size / 7;
  for (let b = 0; b < 7; b++) {
    const l = 0.75 + r() * 0.5;
    x.fillStyle = `rgb(${78 * l},${39 * l},${19 * l})`;
    x.fillRect(b * wide, 0, wide, size);
    for (let i = 0; i < 130; i++) {
      const px = b * wide + r() * wide, w = (r() - 0.5) * 16;
      x.strokeStyle = r() < 0.7 ? `rgba(24,9,3,${0.08 + r() * 0.22})` : `rgba(170,98,48,${0.04 + r() * 0.12})`;
      x.lineWidth = 0.6 + r() * 1.8;
      x.beginPath();
      x.moveTo(px, 0);
      x.bezierCurveTo(px + w, size * 0.3, px - w, size * 0.7, px + w * 0.4, size);
      x.save();
      x.beginPath();
      x.rect(b * wide, 0, wide, size);
      x.clip();
      x.beginPath();
      x.moveTo(px, 0);
      x.bezierCurveTo(px + w, size * 0.3, px - w, size * 0.7, px + w * 0.4, size);
      x.stroke();
      x.restore();
    }
    x.fillStyle = 'rgba(8,3,1,.85)';
    x.fillRect(b * wide - 1.5, 0, 3, size);
  }
  for (let i = 0; i < 26; i++) {   // rings of tea
    const a = r() * 6.3, d = (0.12 + r() * 0.33) * size, q = 20 + r() * 9;
    x.strokeStyle = `rgba(20,7,2,${0.18 + r() * 0.25})`;
    x.lineWidth = 2 + r() * 3;
    x.beginPath();
    x.arc(size / 2 + Math.cos(a) * d, size / 2 + Math.sin(a) * d, q, r() * 6, r() * 6 + 4.4);
    x.stroke();
  }
  for (let i = 0; i < 90; i++) {
    const px = r() * size, py = r() * size, a = r() * 6.3, l = 14 + r() * 60;
    x.strokeStyle = `rgba(190,130,80,${0.05 + r() * 0.13})`;
    x.lineWidth = 0.7;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
// thin smoke that drifts through the light
function smoke(count) {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,.55)');
  g.addColorStop(0.5, 'rgba(255,255,255,.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c), all = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xffc58a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.userData = { a: i * 2.4, r: 0.15 + ((i * 0.37) % 1) * 0.55, s: 0.5 + ((i * 0.71) % 1) * 0.6, p: i / count };
    all.add(s);
  }
  all.tick = (t) => {
    for (const s of all.children) {
      const u = s.userData, k = (t * 0.035 + u.p) % 1, a = u.a + t * 0.07;
      s.position.set(Math.cos(a) * u.r, 1.12 + k * 0.85, Math.sin(a) * u.r);
      s.scale.setScalar(u.s * (0.6 + k * 0.7));
      s.material.rotation = a;
      s.material.opacity = 0.05 * Math.sin(k * Math.PI);
    }
  };
  return all;
}

export function night(renderer, scene, { shadow = 1024 } = {}) {
  scene.background = new THREE.Color(0x070504);
  scene.fog = new THREE.Fog(0x070504, 3.2, 7.5);
  // what shines on wet eyes, brass and varnish: a dark room with a lamp and a red sign
  const room = new THREE.Scene(), put = (c, i, x, y, z, w, h, d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) }));
    m.position.set(x, y, z);
    room.add(m);
  };
  const shell = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 12), new THREE.MeshBasicMaterial({ color: 0x120b08, side: THREE.BackSide }));
  room.add(shell);
  put(0xffc27a, 26, 0, 3.1, 0, 1.1, 0.3, 1.1);
  put(0xff3a22, 5, -5, 2.4, -4, 2.6, 0.7, 0.2);
  put(0x3f8f9c, 2.2, 5, 2, -4.5, 1.6, 2.4, 0.2);
  put(0x6a3a18, 1.1, 0, -1.4, 0, 3, 0.2, 3);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(room, 0.03).texture;
  pm.dispose();

  const lamp = new THREE.SpotLight(0xffdcb2, 9, 6, 1.02, 0.55, 2);
  lamp.position.set(0, 1.92, 0);
  lamp.target.position.set(0, 0.7, 0);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(shadow, shadow);
  lamp.shadow.camera.near = 0.15;
  lamp.shadow.camera.far = 3.4;
  lamp.shadow.bias = -0.0006;
  lamp.shadow.normalBias = 0.006;
  lamp.shadow.radius = 5;
  scene.add(lamp, lamp.target);
  // the lit table throws warm light back up into the faces
  const back = new THREE.PointLight(0xffa86c, 0.34, 2.6, 1.6);
  back.position.set(0, 0.92, 0);
  const red = new THREE.PointLight(0xff3018, 2.2, 5, 1.7), blue = new THREE.PointLight(0x4fb4d8, 2.4, 5.5, 1.7);
  red.position.set(-1.9, 1.75, -1.7);
  blue.position.set(2.0, 1.7, -1.5);
  const sky = new THREE.HemisphereLight(0x33415c, 0x4a2814, 0.85);
  scene.add(back, red, blue, sky);

  const table = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ map: boards(), roughness: 0.46 }), brass = new THREE.MeshStandardMaterial({ color: 0xb98a3c, metalness: 1, roughness: 0.32 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.585, 0.045, 64), wood), rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.012, 10, 80), brass), leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.72, 20), wood);
  top.position.y = 0.7575;
  rim.position.y = 0.762;
  rim.rotation.x = Math.PI / 2;
  leg.position.y = 0.37;
  top.receiveShadow = top.castShadow = true;
  table.add(top, rim, leg);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshStandardMaterial({ color: 0x1d120c, roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(table, floor);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.17, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f3b2c, roughness: 0.35, side: THREE.DoubleSide, emissive: 0x3a1c08, emissiveIntensity: 0.5 })), bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffdca0).multiplyScalar(3) }));
  shade.position.y = 2.02;
  bulb.position.y = 1.95;
  scene.add(shade, bulb);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.86, 1.18, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float h; varying vec3 n, v; void main(){ h = uv.y; vec4 p = modelViewMatrix * vec4( position, 1. ); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying float h; varying vec3 n, v; void main(){ float e = pow( abs( dot( normalize( n ), normalize( v ) ) ), 2.2 ); gl_FragColor = vec4( vec3( 1., .68, .38 ) * .085 * e * h * h, 1. ); }' }));
  cone.position.y = 1.37;
  const haze = smoke(14);
  scene.add(cone, haze);
  return { cone, haze, lamp, back, red, blue, sky, table, shade, bulb };
}
