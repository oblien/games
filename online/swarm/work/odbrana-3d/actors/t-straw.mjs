import { fakeView, shot, core, Rigs } from './soft.mjs';
import * as S from '/home/games/online/games/odbrana-3d/src/view/actors/straw.js';
S.useMatrix(core.De);
const v = fakeView(), R = new Rigs(v), kinds = Object.keys(S.BUILD);
R.begin();
const base = { time: 1.3, phase: 1, run: 1, swing: 0, hurt: 0, stun: false, still: false, down: 0, size: 1 };
const put = (kind, x, z, yaw, more = {}) => { const boss = kind.startsWith('boss-') ? kind.slice(5) : null, k = boss ? 'chief' : kind; const at = R.add('straw:' + kind, S.SHAPE[k].bones, S.BUILD[kind], { figure: true }); S.poseStraw(R.data, at, k, x, 0, z, { ...base, yaw, boss, ...more }); R.dye(more.team ?? 0xe04a30); v.contact(x, 0, z, 12); };
const mode = process.argv[2] ?? 'small';
if (mode === 'small') {
  ['line', 'scout', 'guard', 'horse', 'standard'].forEach((k, i) => { put(k, i * 62 - 124, 0, 0.5); put(k, i * 62 - 124, 95, -2.2, { phase: 2.4, team: 0x2ba3b4 }); put(k, i * 62 - 124, 190, 1.5, { phase: 0.4, swing: 0.2, run: 0 }); });
  console.log(await shot(v, R, './straw.jpg', { w: 1300, h: 1000, scale: 3.6, cy: 24, cz: 95 }));
} else {
  ['chief', 'decoy', ...kinds.filter((k) => k.startsWith('boss-'))].forEach((k, i) => put(k, (i % 4) * 110 - 165, i > 3 ? 210 : 0, 0.45, { team: i % 2 ? 0x2ba3b4 : 0x7a5a9c }));
  put('line', -215, 40, 0.5);
  console.log(await shot(v, R, './giants.jpg', { w: 1400, h: 1000, scale: 2.9, cy: 55, cz: 100 }));
}
for (const [k, i] of R.kinds) console.log(k, i.triangles);
