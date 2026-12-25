// Pictures of the figures: node test/world-lab/run.mjs test/actors-lab/first.mjs <out folder>
import { readFileSync } from 'node:fs';
const help = readFileSync(new URL('./page-helpers.js', import.meta.url), 'utf8');
export default [
  {
    name: 'a1-lineup', open: { seconds: 6, count: 8 },
    js: help + `
      const f = lab.frame; f.cuts = [];
      for (let i = 0; i < 8; i++) A.at(i, (i % 4) * 4.6 - 7, i > 3 ? 5 : 0, 0.35, { v: 7, look: [i, [0, 0, 2, 3, 1, 4, 5, 0][i], 0, i % 7, 0, 0, 0] });
      ['99999999', '012345678', '9999', '888888888888', '99', '0000111122', '777788889999aaaa', '6'].forEach((p, i) => A.bales(i, p));
      A.eye(0, 0.8, 2.4, 25, 34, 0, 34);
      A.run(0.5, (m, dt) => { m.x -= Math.sin(m.yaw) * m.v * dt; m.z -= Math.cos(m.yaw) * m.v * dt; });`,
  },
  {
    name: 'a2-states',
    js: `
      const f = lab.frame, S = [A.F.BOOST, A.F.STUN, A.F.FRENZY, A.F.FIRE, A.F.AUTO, A.F.CROWN, A.F.MAGNET, A.F.HUNTED | A.F.MEGA];
      for (let i = 0; i < 8; i++) A.at(i, (i % 4) * 5.4 - 8, i > 3 ? 6 : -1, 0.35, { flags: S[i], width: i === 7 ? 4.7 : 2.6 });
      A.run(0.6, (m, dt) => { m.x -= Math.sin(m.yaw) * m.v * dt * 0.7; m.z -= Math.cos(m.yaw) * m.v * dt * 0.7; });`,
  },
  {
    name: 'a3-movers',
    js: `
      const f = lab.frame;
      for (let i = 0; i < 8; i++) if (i) f.mowers[i] = null; else A.at(0, -9, 9, 0, { v: 0 });
      const K = [['goose', { state: 1 }], ['goose', { state: 2 }], ['goose', { state: 4 }], ['duck'], ['duckling'], ['sheep', { state: 1 }], ['golfball', { y: 2 }], ['mole', { state: 0 }], ['mole', { state: 1 }], ['saw', { y: 0.3, by: 0 }], ['rusty', { by: 0, state: 1 }], ['bomb', { state: 1, by: 0 }], ['molehill', { by: 0 }], ['egg'], ['weed', { state: 3 }], ['gnome'], ['snowball'], ['sprinkler', { state: 0 }]];
      K.forEach(([k, more], i) => A.mover(k, (i % 6) * 3.4 - 8.5, Math.floor(i / 6) * 4 - 6, { yaw: 0.5, ...more }));
      A.mover('bramble', 13, -4, { state: 1 });
      A.eye(1.5, 0.6, -1, 25, 38, 0, 38);
      A.run(0.7);`,
  },
  {
    name: 'a4-game', open: { seconds: 40, count: 8 },
    js: `
      A.eye(null);
      const f = lab.frame; f.shared.bubbles = '123456';
      ['99999999', '012345678', '9999', '888888888888', '99', '0000111122', '777788889999aaaa', '6'].forEach((p, i) => A.bales(i, p));
      const me = f.mowers[0];
      A.at(1, me.x + 5, me.z - 3, 2.2, { flags: A.F.BOOST });
      A.at(2, me.x - 6, me.z + 3, 1.2, { flags: A.F.FRENZY });
      A.at(3, me.x + 7, me.z + 4, -1);
      f.loose = [0, 1, 2, 3, 4].map((i) => ({ id: i, x: me.x - 3 + i, z: me.z - 4, value: i, from: 0 }));
      A.mover('goose', me.x - 4, me.z - 2, { state: 1, by: 0, yaw: 1 });
      A.run(0.7);`,
  },
];
