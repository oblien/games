import { ACT, D, FLAG, HEROES, HATS, arena, behind, first, from, hatsOf, man, play, state } from './stage-lib.js';
let begun = null;
const go = () => (begun ??= first('sunCourt'));
const run = (a, v, f, n) => { a.x0 ??= a.x; a.z0 ??= a.z; a.x = a.x0 - (a.vx * (n - 1 - f)) / 60; a.z = a.z0 - (a.vz * (n - 1 - f)) / 60; };
window.shots = {
  async mine() { // own archer running home with nine hats
    await go();
    const v = state();
    v.archers = [man(0, 12, 16, 200 * D, { hero: 'fox', hats: hatsOf(9, 1, () => 1), vx: -6.2, vz: -2.2 }), man(1, 7.5, 12.5, 40 * D, { hero: 'rook', draw: 1, hats: hatsOf(4, 2, () => 0) }), man(2, 9, 18, 220 * D, { hero: 'wren', hats: hatsOf(2, 3), vx: -5, vz: 0 }), man(3, 4, 17, 0, { hero: 'raven', draw: 1, hats: hatsOf(6, 4, () => 0) })];
    behind(v, 0, -0.04, 188 * D);
    v.loose = [{ id: 1, k: 12, o: 1, x: 8, y: 0, z: 15, f: 1, s: 1 }, { id: 2, k: 3, o: 0, x: 9.4, y: 0, z: 13.4, f: 1, s: 1 }, { id: 3, k: 14, o: 1, x: 6.4, y: 0, z: 16.2, f: 1, s: 1 }];
    return play(v, 70, (q, f, n) => { q.archers.forEach((a) => run(a, q, f, n)); q.archers[1].draw = q.archers[3].draw = Math.min(1, f / 25); });
  },
  async lineup() {
    await go();
    const v = state();
    from(v, 13.5, 1.5, 21.6, 13.5, 0.95, 14.5, 38);
    HEROES.forEach((h, i) => v.archers.push(man(i, 13.5 + (i - 3.5) * 1.16, 14.5 + (i % 2) * 0.5, 90 * D + (i - 3.5) * 0.06)));
    return play(v, 50);
  },
  async faces() {
    await go();
    const v = state();
    from(v, 13.5, 1.62, 16.6, 13.5, 1.52, 14.5, 38);
    HEROES.forEach((h, i) => v.archers.push(man(i, 13.5 + ((i % 4) - 1.5) * 0.66, 14.5 - (i > 3 ? 1.6 : 0) + (i % 2) * 0.1, 90 * D, { y: i > 3 ? 0.42 : 0 })));
    return play(v, 50);
  },
  async budget() {
    await go();
    const v = state();
    HEROES.forEach((h, i) => v.archers.push(man(i, 13.5 + (i ? (i - 4) * 1.5 : 0), i ? 13 : 18, i ? 90 * D : -90 * D, { hats: hatsOf(12, i), draw: i % 3 === 1 ? 1 : 0 })));
    v.loose = Array.from({ length: 24 }, (_, i) => ({ id: i, k: i, o: i % 8, x: 8 + (i % 8) * 1.6, y: 0, z: 14.4 + Math.floor(i / 8) * 1.2, f: 1, s: 1 }));
    behind(v, 0, 0.02);
    return play(v, 50, (q, f) => q.archers.forEach((a, i) => (a.draw = i % 3 === 1 ? Math.min(1, f / 25) : 0)));
  },
};
