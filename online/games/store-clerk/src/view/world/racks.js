// Shelves with their goods: hop in, lean and blink when wrong, tip over with a bounce, creak before they fall. Freezer, bin and pyramid share the slots.
import * as THREE from 'three';
import { GOODS } from '../../data/goods.js';
import { slotSpot } from '../../sim/layout.js';
import { patchMaterial } from '../../../../../shared/gfx.js';
import { CELL, rackPic } from './atlas.js';
import { SHELF, shelfGeometry, shelfPrintGeometry } from './shapes.js';

const RAD = Math.PI / 180;
/** Goods stand a little larger on a shelf than in a hand, so that they can be read from above. Free height between the boards: 0.46 m */
const SCALE = GOODS.map((g) => Math.min(1.4, Math.max(1, Math.min(0.52 / g.size[0], 0.43 / g.size[1]))));

/** @param {{group:any, layout:any, theme:any, atlas:any, model:any, stock:any, lamps:any, soft:any, solid:any}} o stock: goods pools with add(type, matrix, r, g, b) */
export function createRacks({ group, layout, theme, atlas, model, stock, lamps, soft, solid }) {
  const bodies = [], W = atlas.texture.image?.width ?? 2048, H = atlas.texture.image?.height ?? 1024;
  const shelves = layout.racks.filter((r) => r.kind === 'shelf');
  // printed parts, one draw for all shelves
  const paper = new THREE.MeshStandardMaterial({ map: atlas.texture, roughness: 0.7 });
  patchMaterial(paper, 'sc-cell', { vertexHead: 'attribute vec2 aCell;', world: 'vMapUv += aCell;' });
  const sheet = shelfPrintGeometry(W, H), print = new THREE.InstancedMesh(sheet, paper, Math.max(1, shelves.length)), cells = new Float32Array(Math.max(1, shelves.length) * 2);
  shelves.forEach((r, n) => {
    const at = atlas.put('rack' + r.i, CELL.w, CELL.h, (g) => rackPic(g, r, GOODS[r.good].price));
    (cells[n * 2] = at.x / W), (cells[n * 2 + 1] = -at.y / H);
  });
  sheet.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 2));
  Object.assign(print, { frustumCulled: false, receiveShadow: true, visible: shelves.length > 0 });
  group.add(print);
  for (const team of [0, 1]) {
    const list = shelves.filter((r) => (r.team ?? 0) === team);
    if (!list.length) continue;
    const look = team ? theme.rival : theme.home, mesh = new THREE.InstancedMesh(look ? shelfGeometry(look.panel, look.cap) : shelfGeometry(), solid, list.length);
    Object.assign(mesh, { castShadow: true, receiveShadow: true, frustumCulled: false });
    group.add(mesh);
    bodies.push({ mesh, list });
  }

  const M = new THREE.Matrix4(), L = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const rows = layout.racks.map((spot, i) => {
    const shelf = spot.kind === 'shelf', team = bodies.findIndex((b) => b.list.includes(spot));
    return {
      spot, shelf, team, index: shelf ? bodies[team].list.indexOf(spot) : -1, print: shelves.indexOf(spot), yaw: spot.axis === 'z' ? Math.PI / 2 : 0,
      tilt: 0, was: 0, bounce: 0, size: 0, wobble: 0, creak: 0, written: NaN, first: true, matrix: new THREE.Matrix4(), side: 1,
      seen: new Int8Array(10), age: new Float32Array(10).fill(9),
      places: Array.from({ length: 10 }, (_, k) => slotSpot(shelf ? { ...spot, axis: 'x', w: Math.max(spot.w, spot.d), d: Math.min(spot.w, spot.d) } : spot, k)),
      turns: Array.from({ length: 10 }, (_, k) => Math.sin(i * 12.9 + k * 78.2) * 0.13),
    };
  });
  const off = [
    model.on('creak', (d) => rows[d.rack] && (rows[d.rack].creak = 0.6)),
    model.on('heaved', (d) => rows[d.rack] && ((rows[d.rack].wobble = 1), (rows[d.rack].creak = 0))),
  ];
  let time = 0;

  function pose(r) {
    const tilt = r.tilt, sign = tilt < 0 || (tilt === 0 && r.side < 0) ? -1 : 1, pivot = sign > 0 ? SHELF.front : SHELF.back;
    const shake = r.creak > 0 ? Math.sin(time * 34) * 2.4 * Math.min(1, r.creak * 3) : 0, wob = r.wobble > 0.02 ? Math.sin((1 - r.wobble) * 22) * 7 * r.wobble * r.wobble : 0;
    const back = r.bounce < 1 ? Math.abs(Math.sin(r.bounce * Math.PI * 2.4)) * Math.exp(-r.bounce * 4.2) * r.size * sign : 0;
    const angle = tilt + shake + wob - back;
    if (angle === r.written) return false;
    r.written = angle;
    const z = angle > 0 ? SHELF.front : angle < 0 ? SHELF.back : pivot, slide = Math.min(1, Math.abs(angle) / 90) * 0.12 * Math.sign(angle);
    M.makeRotationY(r.yaw).setPosition(r.spot.x, 0, r.spot.z);
    T.makeTranslation(0, 0, z + slide), M.multiply(T);
    T.makeRotationX(angle * RAD), M.multiply(T);
    T.makeTranslation(0, 0, -z), M.multiply(T);
    r.matrix.copy(M);
    return true;
  }

  return {
    rows, print,
    update(dt, now) {
      time = now;
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i], row = model.racks[i];
        if (!row) continue;
        const { spot } = r;
        if (r.shelf) {
          r.was = r.tilt;
          r.tilt = Math.abs(row.tilt) < 0.4 ? 0 : row.tilt;
          if (r.tilt) r.side = Math.sign(r.tilt);
          if (Math.abs(r.tilt) > 84 && Math.abs(r.was) <= 84) (r.bounce = 0), (r.size = 13);
          if (r.tilt === 0 && Math.abs(r.was) > 4) r.wobble = Math.max(r.wobble, 0.8);
          r.bounce = Math.min(1, r.bounce + dt * 1.5);
          r.wobble = Math.max(0, r.wobble - dt * 1.7);
          r.creak = Math.max(0, r.creak - dt);
          if (pose(r)) {
            bodies[r.team].mesh.setMatrixAt(r.index, r.matrix), (bodies[r.team].mesh.instanceMatrix.needsUpdate = true);
            print.setMatrixAt(r.print, r.matrix), (print.instanceMatrix.needsUpdate = true);
          }
          const down = Math.min(1, Math.abs(r.tilt) / 90), reach = 0.42 + down * 0.42, shift = down * 0.62 * r.side;
          T.makeRotationY(r.yaw).setPosition(spot.x + (spot.axis === 'z' ? shift : 0), 0.012, spot.z + (spot.axis === 'z' ? 0 : shift));
          soft.add(T, 1.96, reach, 0.26, 0.42);
        }
        let right = 0, fresh = 0;
        const flat = r.shelf && r.written === 0;
        for (let k = 0; k < 10; k++) {
          const code = row.slots[k] | 0;
          if (code !== r.seen[k]) {
            if (code && !r.first) r.age[k] = -0.055 * fresh++;
            else r.age[k] = 9;
            r.seen[k] = code;
          }
          if (!code) continue;
          const t = code - 1, wrong = t !== spot.good, q = r.places[k], s = r.shelf ? SCALE[t] ?? 1 : 1, age = (r.age[k] += dt);
          if (!wrong) right++;
          if (age < 0) continue;
          // hop in: down from above, squash, settle
          let y = 0, sx = 1, sy = 1;
          if (age < 0.5) {
            const a = Math.min(1, age / 0.17);
            y = (1 - a * a) * 0.3;
            if (a >= 1) { const w = Math.exp(-(age - 0.17) * 13) * Math.cos((age - 0.17) * 32) * 0.24; (sy = 1 - w), (sx = 1 + w * 0.6); }
          }
          const blink = wrong ? 0.5 + 0.5 * Math.sin(now * 7) : 0;
          E.set(wrong ? 0.12 : 0, r.turns[k] + (wrong ? 0.5 : 0), wrong ? 0.26 + 0.05 * Math.sin(now * 7) : 0);
          if (!r.shelf) (E.y += k * 1.3), spot.good === 8 && ((E.x += 0.25 * Math.sin(k * 2.1)), (E.z += 0.3 * Math.cos(k * 1.7)));
          L.compose(P.set(q.x, q.y + y, q.z), Q.setFromEuler(E), S.set(s * sx, s * sy, s * sx));
          if (r.shelf) M.multiplyMatrices(r.matrix, L);
          else (M.copy(L)), (M.elements[12] += spot.x), (M.elements[14] += spot.z);
          stock.add(t, M, 1 + blink * 1.1, 1 - blink * 0.45, 1 + blink * 0.35);
          void flat;
        }
        r.first = false;
        // low stock is visible at once: yellow lamp at three or fewer, red blinking at one or none
        if (r.shelf && Math.abs(r.tilt) < 20 && model.round.phase === 'open') {
          const low = right <= 1 ? 2 : right <= 3 ? 1 : 0;
          if (low) {
            const on = low === 2 ? (Math.sin(now * 9) > -0.2 ? 1 : 0.25) : 0.85;
            for (const side of [-1, 1]) {
              L.makeTranslation(side * 0.82, 1.5, -0.2);
              L.scale(S.setScalar(0.115 + (low === 2 ? 0.025 * on : 0)));
              M.multiplyMatrices(r.matrix, L);
              low === 2 ? lamps.add(M, 2.6 * on, 0.12 * on, 0.1 * on) : lamps.add(M, 1.9 * on, 1.15 * on, 0.12);
            }
          }
        }
      }
    },
    /** Where a slot is now in the world, for effects */
    dispose() {
      off.forEach((f) => f?.());
      for (const b of bodies) b.mesh.removeFromParent(), b.mesh.geometry.dispose(), b.mesh.dispose();
      print.removeFromParent(), sheet.dispose(), print.dispose(), paper.dispose();
    },
  };
}
