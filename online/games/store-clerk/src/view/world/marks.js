// Painted on the floor for a while: the outline where a fridge or the cake has to go, and the mats of the upgrade vote.
import * as THREE from 'three';
import { BIGS } from '../../data/goods.js';
import { UPGRADE } from '../../data/upgrades.js';
import { ICON } from '../../ui/icons.js';
import { C } from './kit.js';
import { matPic } from './atlas.js';

const canvasOf = (width, height) => (globalThis.document ? Object.assign(document.createElement('canvas'), { width, height }) : null);

/** @param {{group:any, model:any, square:any, paints:any}} o */
export function createMarks({ group, model, square, paints }) {
  const mats = [], goal = paintGoal(), sheet = paints.goal;
  let key = '';
  sheet.map = goal;
  const spots = [0, 1].map(() => { const m = new THREE.Mesh(square, sheet); (m.visible = false), (m.renderOrder = 3), group.add(m); return m; });
  function paintGoal() {
    const c = canvasOf(256, 256), g = c?.getContext('2d');
    if (!g) return new THREE.Texture();
    (g.strokeStyle = '#fff'), (g.lineWidth = 20), g.setLineDash([44, 24]), g.beginPath(), g.roundRect(18, 18, 220, 220, 34), g.stroke(), g.setLineDash([]);
    (g.fillStyle = 'rgba(255,255,255,.25)'), g.beginPath(), g.roundRect(40, 40, 176, 176, 22), g.fill();
    (g.fillStyle = '#fff'), g.beginPath(), g.moveTo(128, 190), g.lineTo(70, 122), g.lineTo(106, 122), g.lineTo(106, 66), g.lineTo(150, 66), g.lineTo(150, 122), g.lineTo(186, 122), g.closePath(), g.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function wipe() {
    for (const m of mats.splice(0)) m.mesh.removeFromParent(), m.mesh.material.map?.dispose(), m.mesh.material.dispose();
  }
  const colors = [C.teal, C.berry, '#2f8fe0', '#ff8a3d'];
  return {
    update(dt, now) {
      let n = 0;
      for (const j of model.jobs) {
        if ((j.k !== 'big' && j.k !== 'cake') || n > 1) continue;
        const size = BIGS[j.p]?.size ?? [1, 1, 1], m = spots[n++], k = 1 + Math.sin(now * 5) * 0.05;
        m.position.set(j.x, 0.03, j.z), m.scale.set((size[0] / 2 + 0.35) * k, 1, (size[2] / 2 + 0.35) * k), (m.visible = true);
      }
      sheet.color.setHSL(0.92, 1, 0.62 + 0.1 * Math.sin(now * 5));
      for (; n < 2; n++) spots[n].visible = false;
      const list = model.round.mats ?? [], next = list.map((m) => m.id + m.x + ',' + m.z).join();
      if (next !== key) {
        key = next;
        wipe();
        list.forEach((o, i) => mats.push(makeMat(o, i)));
      }
      for (const m of mats) { // the mat somebody stands on grows a little and lights up
        let on = 0;
        for (const c of model.clerks.values()) if (Math.abs(c.x - m.x) < 1.28 && Math.abs(c.z - m.z) < 1) on++;
        m.k += ((on ? 1 : 0) - m.k) * Math.min(1, dt * 10);
        const s = 1.28 + 0.1 * m.k + (on ? Math.sin(now * 8) * 0.015 : 0);
        m.mesh.scale.set(s, 1, s * 0.78), m.mesh.material.color.setScalar(1 + 0.22 * m.k);
      }
    },
    dispose() {
      wipe(), goal.dispose();
      for (const m of spots) m.removeFromParent();
    },
  };
  function makeMat(o, i) {
    const c = canvasOf(384, 300), t = c ? new THREE.CanvasTexture(c) : new THREE.Texture(), color = colors[i % 4], material = paints.mat.clone();
    if (c) {
      const draw = (icon) => (matPic(c.getContext('2d'), 384, 300, o.id, color, icon), (t.needsUpdate = true)), icon = new Image(192, 192);
      draw(null);
      icon.onload = () => draw(icon);
      icon.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 48 48">' + (ICON[UPGRADE[o.id]?.icon] ?? ICON.gift ?? '') + '</svg>');
    }
    (t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 4), (material.map = t);
    const mesh = Object.assign(new THREE.Mesh(square, material), { receiveShadow: true, renderOrder: 2 });
    mesh.position.set(o.x, 0.025, o.z), group.add(mesh);
    return { mesh, x: o.x, z: o.z, k: 0 };
  }
}
