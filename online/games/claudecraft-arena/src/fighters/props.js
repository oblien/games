// What a boon looks like on a body. Built once per body in rest pose, every piece hangs stiffly on one bone, all pieces of a body are one draw call.
import * as THREE from 'three';
import { box, cone, cutout, ring, sculpt, sphere, star, tube } from './shapes.js';

const { PI, max, min } = Math;
/** `look` values of src/data/boons.js that change something else than the props: size of the weapon, width of the body. */
export const ELSEWHERE = ['bigweapon', 'wide'];

/**
 * @param {string[]} looks @param {{ at: (bone: string) => THREE.Vector3, index: Record<string, number>, box: (bones: string[]) => THREE.Box3, head: { y: number, z: number, width: number }, height: number }} body rest pose
 * @returns {THREE.BufferGeometry|null}
 */
export function buildProps(looks, body) {
  const wanted = looks.filter((l) => PIECES[l]);
  return wanted.length ? sculpt((add) => wanted.forEach((look, i) => PIECES[look](add, body, i))) : null;
}
const drop = (g, v) => g.translate(v.x, v.y, v.z);

/** Places on the belt: right hip, left hip, back. */
function belt(body, n) {
  const b = body.box(['pelvis']), a = [-2.2, 2.2, PI][n % 3], rx = (b.max.x - b.min.x) / 2, rz = (b.max.z - b.min.z) / 2, p = body.at('pelvis');
  return { x: Math.sin(a) * rx * 1.02, y: p.y + 0.01, z: (b.max.z + b.min.z) / 2 + Math.cos(a) * rz * 1.05, turn: a, bone: body.index.pelvis };
}
const egg = (r) => {
  const g = sphere(r, 14, 10), at = g.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i) / r, k = y > 0 ? 1 - y * 0.17 : 1;
    at.setXYZ(i, at.getX(i) * k, at.getY(i) * (y > 0 ? 1.4 : 1.02), at.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
};
const PIECES = {
  boots(add, body) {
    for (const s of ['l', 'r']) {
      const b = body.box(['foot_' + s, 'ball_' + s]), ankle = body.at('foot_' + s), knee = body.at('calf_' + s), x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, w = (b.max.x - b.min.x) * 0.56, l = (b.max.z - b.min.z) * 0.55, h = max(0.1, ankle.y * 1.12);
      // Shoe and sole share one outline: a rounded box seen from above.
      const shoe = (grow, high, floor) => {
        const g = sphere(1, 18, 12), at = g.attributes.position;
        for (let i = 0; i < at.count; i++) {
          const a = at.getX(i), c = at.getZ(i), r = Math.hypot(a, c) || 1, box = 1 / max(Math.abs(a), Math.abs(c) || 1e-3, 1e-3) * r, k = Math.min(1.22, 0.45 + box * 0.55) * grow;
          at.setXYZ(i, x + a * k * w, max(floor, at.getY(i) * high), z + c * k * l);
        }
        g.computeVertexNormals();
        return g;
      };
      add(shoe(1.02, h, 0.02), '#ffcf1f', { top: 1.15, bottom: 0.8, bone: body.index['foot_' + s] });
      add(shoe(1.09, 0.045, 0.002), '#fff3c4', { top: 1, bottom: 0.9, bone: body.index['foot_' + s] });
      const y0 = ankle.y, y1 = ankle.y + (knee.y - ankle.y) * 0.55, r = body.girth(['calf_' + s, 'foot_' + s], y0, y1, ankle, knee) * 1.04, cx = (ankle.x * 0.72 + knee.x * 0.28), cz = ankle.z * 0.72 + knee.z * 0.28;
      add(tube(r * 1.06, r * 0.96, y1 - y0 * 0.7, 16, true).translate(cx, (y1 + y0 * 0.7) / 2, cz), '#ffcf1f', { top: 1.12, bottom: 0.82, bone: body.index['calf_' + s] });
      add(ring(r * 1.06, 0.02, 6, 18).rotateX(PI / 2).translate(cx, y1, cz), '#e2452e', { bone: body.index['calf_' + s] });
    }
  },
  fire(add, body) {
    for (const s of ['l', 'r']) {
      const b = body.box(['foot_' + s]), a = body.at('foot_' + s), r = (b.max.x - b.min.x) * 0.55;
      add(ring(r, 0.03, 6, 16).rotateX(PI / 2).translate(a.x, a.y + 0.03, a.z), '#ff7a1e', { top: 1.3, bottom: 0.9, glow: 0.9, bone: body.index['foot_' + s] });
      for (let i = 0; i < 5; i++) add(cone(0.035, 0.16 + (i % 2) * 0.06, 5).rotateX(-0.75).translate(0, 0.08, -r * 1.05).rotateY((i - 2) * 0.5).translate(a.x, a.y + 0.03, a.z), i % 2 ? '#ffd23d' : '#ff6a1e', { top: 1.4, bottom: 0.9, glow: 1, bone: body.index['foot_' + s] });
    }
  },
  spikes(add, body) {
    for (const s of ['l', 'r']) {
      const name = body.index['pauldron_' + s] !== undefined ? 'pauldron_' + s : 'upperarm_' + s, b = body.box([name, 'upperarm_' + s]), side = s === 'l' ? Math.sign(body.at('upperarm_l').x) : Math.sign(body.at('upperarm_r').x), k = min(1.25, body.height / 1.9);
      const x = body.at('upperarm_' + s).x + side * 0.03 * k, y = b.max.y - 0.05 * k, z = (b.min.z + b.max.z) / 2;
      for (const [a, up, h] of [[-0.75, 0.75, 0.24], [0, 0.55, 0.34], [0.75, 0.75, 0.24]]) {
        add(cone(0.062 * k, h * k, 7).translate(0, h * k * 0.5, 0).rotateZ(-side * up).rotateX(a).translate(x, y - 0.03, z), '#aeb8c6', { top: 1.55, bottom: 0.5, bone: body.index[name] });
        add(tube(0.07 * k, 0.085 * k, 0.05, 9).rotateZ(-side * up).rotateX(a).translate(x, y - 0.03, z), '#6b4423', { bone: body.index[name] });
      }
    }
  },
  mouth(add, body) {
    const b = body.box(['spine_02', 'spine_03']), at = body.at('spine_03'), k = body.height / 2, place = (g) => g.rotateX(0.35).rotateZ(0.75).translate(0.02, at.y, b.min.z - 0.07 * k), bone = body.index.spine_03;
    add(place(tube(0.17 * k, 0.05 * k, 0.4 * k, 16, true)), '#e2452e', { top: 1.25, bottom: 0.8, bone });
    add(place(tube(0.045 * k, 0.16 * k, 0.4 * k, 16, true).scale(1, -1, 1)), '#fff1d6', { top: 1, bottom: 0.6, bone });
    add(place(ring(0.17 * k, 0.022 * k, 6, 18).rotateX(PI / 2).translate(0, 0.2 * k, 0)), '#fff1d6', { bone });
    add(place(tube(0.05 * k, 0.05 * k, 0.09 * k, 10).translate(0, -0.23 * k, 0)), '#3a2a20', { bone });
  },
  lunch(add, body, n) {
    const p = belt(body, n + 1), place = (g) => drop(g.rotateY(p.turn), p), k = max(0.7, body.height / 2);
    add(place(sphere(0.1 * k, 12, 9).scale(0.95, 1.25, 0.8).translate(0, 0, 0.06)), '#b5602a', { top: 1.3, bottom: 0.7, round: true, bone: p.bone });
    add(place(tube(0.028 * k, 0.034 * k, 0.16 * k, 7).translate(0, 0.17 * k, 0.06)), '#fff4de', { bone: p.bone });
    for (const s of [-1, 1]) add(place(sphere(0.036 * k, 7, 6).translate(s * 0.024 * k, 0.255 * k, 0.06)), '#fff4de', { round: true, bone: p.bone });
    add(place(ring(0.085 * k, 0.012, 5, 14).rotateX(PI / 2).translate(0, 0.06 * k, 0.06)), '#e2452e', { bone: p.bone });
  },
  egg(add, body, n) {
    const p = belt(body, n), place = (g) => drop(g.rotateY(p.turn), p), k = max(0.75, body.height / 2);
    add(place(egg(0.1 * k).translate(0, 0, 0.09)), '#2b2a33', { top: 1.9, bottom: 0.8, round: true, bone: p.bone });
    add(place(tube(0.012, 0.012, 0.09, 5).rotateZ(-0.4).translate(0.015, 0.17 * k, 0.09)), '#d9b27a', { bone: p.bone });
    add(place(sphere(0.026, 7, 5).translate(0.035, 0.215 * k, 0.09)), '#ff8a1e', { glow: 1.4, round: true, bone: p.bone });
    add(place(cutout(star(0.045 * k, 0.5, 4), 0.01, 0.004).translate(0, 0.01, 0.09 + 0.1 * k)), '#ff4a3d', { glow: 0.3, bone: p.bone });
  },
  goldegg(add, body, n) {
    const p = belt(body, n), place = (g) => drop(g.rotateY(p.turn), p), k = max(0.75, body.height / 2);
    add(place(egg(0.1 * k).translate(0, 0, 0.09)), '#ffbf2e', { top: 1.35, bottom: 0.75, glow: 0.25, round: true, bone: p.bone });
    add(place(ring(0.09 * k, 0.014, 5, 14).rotateX(PI / 2).translate(0, -0.03, 0.09)), '#7a4a22', { bone: p.bone });
  },
  spot(add, body) {
    const b = body.box(['spine_02', 'spine_03']), at = body.at('spine_03'), k = body.height / 2, bone = body.index.spine_03, y = at.y - 0.02 * k, z = b.max.z + 0.02;
    add(cutout(star(0.115 * k), 0.025, 0.01).translate(0, y, z), '#ffc53d', { top: 1.35, bottom: 0.8, glow: 0.35, bone });
    for (const s of [-1, 1]) add(tube(0.012, 0.012, 0.26 * k, 5).rotateZ(s * 0.55).translate(s * -0.07 * k, y + 0.2 * k, z - 0.03), '#ffdf8a', { glow: 0.1, bone });
  },
  grudge(add, body) {
    const h = body.head, bone = body.index.head, r = h.width * 0.53, y = h.y - h.width * 0.42;
    add(tube(r, r * 1.02, h.width * 0.17, 20, true).translate(0, y, h.z), '#e2231c', { top: 1.2, bottom: 0.85, bone });
    for (const s of [-1, 1]) add(cutout([[-0.03, 0], [-0.045, -0.24], [0.045, -0.24], [0.03, 0]], 0.01, 0.004).rotateX(0.5).rotateZ(s * 0.35).translate(s * 0.03, y, h.z - r), '#e2231c', { bone });
  },
  sparks(add, body) {
    const b = body.box(['spine_02', 'spine_03']), at = body.at('spine_03'), k = body.height / 2;
    add(cutout([[0.02, 0.17], [-0.09, -0.02], [-0.015, -0.02], [-0.03, -0.18], [0.09, 0.03], [0.015, 0.03]].map(([x, y]) => [x * k, y * k]), 0.03, 0.008).translate(0, at.y + 0.06 * k, b.min.z - 0.03), '#ffe04a', { glow: 0.9, bone: body.index.spine_03 });
  },
  steam(add, body) {
    const b = body.box(['spine_02', 'spine_03']), at = body.at('spine_03'), k = body.height / 2, bone = body.index.spine_03;
    for (const s of [-1, 1]) {
      add(tube(0.045 * k, 0.04 * k, 0.34 * k, 10).rotateZ(-s * 0.22).translate(s * 0.13 * k, at.y + 0.17 * k, b.min.z - 0.02), '#8c6a3c', { top: 1.3, bottom: 0.7, bone });
      add(ring(0.047 * k, 0.014, 5, 12).rotateX(PI / 2).rotateZ(-s * 0.22).translate(s * 0.168 * k, at.y + 0.335 * k, b.min.z - 0.02), '#ffcf7a', { glow: 0.2, bone });
    }
  },
};
export const PROP_LOOKS = Object.keys(PIECES);
