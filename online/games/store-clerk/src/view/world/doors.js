// What opens and shuts: sliding doors, the shutter of the delivery, the door of Mr. Crumb, the timed gate of the hatch.
import * as THREE from 'three';
import { NPC } from '../../data/people.js';
import { C, rgb } from './kit.js';

/** @param {{layout:any, theme:any, model:any, built:any, pools:any}} o */
export function createDoors({ layout: L, theme, model, built, pools }) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const place = (x, y, z, yaw, sx, sy, sz) => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, yaw, 0)), S.set(sx, sy, sz));
  const open = { doors: built.doors.map(() => 0), shutters: built.shutters.map(() => 0), offices: built.offices.map(() => 0), gate: 0 };
  let truck = 0, full = 0;
  const off = [model.on('truck', () => (truck = 7))];
  const near = (x, z, r) => {
    for (const c of model.clerks.values()) if (Math.abs(c.x - x) < r && Math.abs(c.z - z) < r) return true;
    for (const c of model.npcs.values()) if (Math.abs(c.x - x) < r && Math.abs(c.z - z) < r) return true;
    return false;
  };
  const go = (v, to, k) => v + Math.max(-k, Math.min(k, to - v));
  const steel = rgb('#cfd6dd'), dark = rgb('#aab4be'), plum = rgb(C.plum), gold = rgb(C.sun), panel = rgb(theme.panel);
  return {
    update(dt, now) {
      truck = Math.max(0, truck - dt);
      let n = 0;
      for (const p of model.pallets) n += p.stack.length;
      if (n > full) truck = Math.max(truck, 1.4);
      full = n;
      built.doors.forEach((d, i) => {
        const o = (open.doors[i] = go(open.doors[i], near(d.x, d.z, 1.9) ? 1 : 0, dt * 4.5)), e = o * o * (3 - 2 * o), half = d.len / 2 - 0.16;
        for (const k of [-1, 1]) pools.panes.add(place(d.x + k * 0.03, 0.05, d.z + k * (half / 2 + e * half * 0.86), 0, 0.04, d.h - 0.12, half));
        for (const k of [-1, 1]) pools.movers.add(place(d.x + k * 0.03, 0.05, d.z + k * (e * half * 0.86 + 0.03), 0, 0.06, d.h - 0.12, 0.05), 1, 1, 1);
      });
      built.shutters.forEach((s, i) => {
        const o = (open.shutters[i] = go(open.shutters[i], truck > 0 ? 1 : 0, dt * 2.6)), slats = 7, h = 1.98 / slats;
        for (let k = 0; k < slats; k++) { const y = k * h + o * 1.75, c = k % 2 ? steel : dark; if (y < 1.95) pools.movers.add(place(s.x, y, s.z - 0.1, 0, s.w, Math.min(h * 0.96, 1.98 - y), 0.07), c[0], c[1], c[2]); }
        pools.movers.add(place(s.x, 0.02 + o * 1.75, s.z - 0.06, 0, s.w, 0.08, 0.08), gold[0], gold[1], gold[2]);
      });
      built.offices.forEach((s, i) => {
        let boss = false;
        for (const c of model.npcs.values()) if (c.kind === NPC.BOSS && Math.abs(c.x - s.x) < 1.2 && c.z < s.z + 1.6) boss = true;
        const o = (open.offices[i] = go(open.offices[i], boss ? 1 : 0, dt * 5)), a = o * 1.5;
        pools.movers.add(place(s.x - 0.4 + Math.cos(a) * 0.4, 0.02, s.z - 0.1 - 0 + Math.sin(a) * 0.4, -a, 0.8, 1.92, 0.07), plum[0], plum[1], plum[2]);
        pools.movers.add(place(s.x - 0.4 + Math.cos(a) * 0.68 - Math.sin(a) * 0.05, 0.92, s.z - 0.1 + Math.sin(a) * 0.68 + Math.cos(a) * 0.05, -a, 0.07, 0.07, 0.09), gold[0], gold[1], gold[2]);
      });
      if (built.gates.length) {
        const o = (open.gate = go(open.gate, model.env.gate ? 1 : 0, dt * 3)), blink = Math.sin(now * 9) > 0;
        for (const g of built.gates) {
          for (let k = 0; k < 6; k++) { const y = k * 0.32 + o * 1.62; if (y < 1.9) pools.movers.add(place(g.x, y, g.z, 0, 0.86, 0.3, 0.12), ...(k % 2 ? gold : panel)); }
          for (const k of [-1, 1]) { place(g.x + k * 0.36, 2.09, g.z + 0.26, 0, 0.09, 0.09, 0.09); model.env.gate ? pools.lamps.add(M, 0.3, 1.9, 0.4) : pools.lamps.add(M, blink ? 2.6 : 0.8, 0.12, 0.1); }
        }
      }
    },
    dispose: () => off.forEach((f) => f?.()),
  };
}
