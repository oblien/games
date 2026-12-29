// What is left after a bang: a flash and a puff of smoke, and stars when somebody has turned the blood off (gore.js).
import * as THREE from './three.js';
import { V, clamp } from './folk.js';

const dot = (paint) => {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  paint(c.getContext('2d'));
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace });
};
let art;
export const pictures = () => (art ??= {
  star: dot((x) => {
    x.translate(64, 64);
    x.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 54, a = (i * Math.PI) / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath();
    ((x.lineJoin = 'round'), (x.lineWidth = 9), (x.strokeStyle = '#7a3a06'), x.stroke());
    ((x.fillStyle = '#ffd23c'), x.fill());
  }),
  cloud: dot((x) => {
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, d = Math.sqrt(i / 22) * 38, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, r = 24 - d * 0.28, l = 150 + ((i * 53) % 70), g = x.createRadialGradient(px, py - 3, 1, px, py, r);
      g.addColorStop(0, `rgba(${l},${l - 12},${l - 26},.42)`);
      g.addColorStop(1, `rgba(${l - 40},${l - 52},${l - 62},0)`);
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    }
  }),
  spark: dot((x) => {
    const g = x.createRadialGradient(64, 64, 2, 64, 64, 60);
    for (const [k, c] of [[0, 'rgba(255,255,240,1)'], [0.25, 'rgba(255,220,130,.95)'], [0.6, 'rgba(255,130,40,.4)'], [1, 'rgba(255,80,20,0)']]) g.addColorStop(k, c);
    x.fillStyle = g;
    x.beginPath();
    for (let i = 0; i < 18; i++) { const r = i % 2 ? 22 : 62, a = (i * Math.PI) / 9; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
    x.fill();
  }),
});

export class Bang {
  constructor(scene, light) {
    const { star, cloud, spark } = pictures(), sprite = (map, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, ...o })); s.visible = false; scene.add(s); return s; };
    this.stars = Array.from({ length: 5 }, () => sprite(star));
    this.puffs = Array.from({ length: 12 }, () => sprite(cloud));
    this.fire = sprite(spark, { blending: THREE.AdditiveBlending });
    this.light = light; // one light for the whole table: a new one would stop the game for a moment
    this.t = null;
  }
  // stars: for people who do not want to see blood
  go(at, side, quick = false, stars = true) {
    this.funny = stars;
    ((this.t = quick ? 5 : 0), (this.at = at.clone()), (this.side = side.clone()));
  }
  stop() {
    this.t = null;
    for (const s of [...this.stars, ...this.puffs, this.fire]) s.visible = false;
  }
  // head: where the head is now
  tick(dt, head, time) {
    if (this.t === null) return;
    const t = (this.t += dt), { at, side } = this;
    this.fire.visible = t < 0.09;
    this.fire.position.copy(at);
    this.fire.scale.setScalar(0.34 + t * 2);
    this.fire.material.rotation = at.x * 9;
    if (t < 0.14) (this.light.position.copy(at), (this.light.intensity = 14 * (1 - t / 0.14)));
    else if (t < 0.3) this.light.intensity = 0;
    this.puffs.forEach((q, i) => {
      const u = t - i * 0.012, k = clamp(u / 1.8), e = 1 - (1 - k) ** 3, a = i * 2.4;
      q.visible = u > 0 && k < 1;
      if (!q.visible) return;
      q.position.copy(at).addScaledVector(side, e * (0.06 + 0.22 * ((i * 0.37) % 1))).add(V(Math.sin(a) * 0.13 * e, e * (0.05 + 0.34 * ((i * 0.61) % 1)), Math.cos(a) * 0.13 * e));
      q.scale.setScalar(0.07 + 0.27 * e);
      ((q.material.rotation = a + u), (q.material.opacity = 0.5 * (1 - k) ** 1.4));
    });
    this.stars.forEach((q, i) => {
      const a = time * 3.4 + (i * Math.PI * 2) / 5, k = this.funny ? clamp((t - 0.95) * 4) : 0;
      q.visible = k > 0;
      q.position.set(head.x + Math.cos(a) * 0.19, head.y + 0.2 + 0.02 * Math.sin(a * 2), head.z + Math.sin(a) * 0.19);
      q.scale.setScalar(0.058 * k);
      q.material.rotation = Math.sin(time * 5 + i) * 0.4;
    });
  }
}
