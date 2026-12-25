import { lift, cut } from './lift.mjs';
const G = '/home/games/online/games/tramontane/';
const N = { je: 'clamp', Pe: 'smooth', sn: 'noise', rn: 'fbm', Qf: 'mix', _e: 'hash', lt: 'damp', Qu: 'wrapAngle' };
lift({ out: G + 'src/sim/obstacles.js', parts: [['m', 24437, 24551]],
  table: { ...N, Co: 'CONTOUR', bx: 'TURN', vx: 'BODY', ya: 'contourAt', xx: 'overlap', _x: 'Obstacles' },
  head: `// Trees, rocks, posts, spectators, tape and TRAPS as circles in 4 m cells. Lifted from the original (class _x), extended for traps.
// An obstacle: { x, z, y, h, r, matiere, mou } + optional { sol, contour, rmax, bas, haut, trap, solid }.
//   y ground height, h height above it, r radius, matiere 'bois' 'roche' 'mousse' 'gens' 'branches', mou soft: slows, never throws.
//   You are above it as soon as the bike's y > ground + h - 0.12, so jumping over things needs no special code.
// Tape between posts lives in "rubans" and only tears.
`, foot: `\nexport { Obstacles, BODY, contourAt };\n` });
lift({ out: G + 'src/sim/track.js', parts: [['m', 24552, 25110]],
  table: { ...N, Qe: 'STEP', ri: 'CELL', oa: 'REACH', xs: 'WILD', ju: 'RUN_IN', Ku: 'RUN_OUT', Yu: 'RAD', yx: 'Track', ca: 'softMin', Ju: 'cubic', ai: 'blur', qc: 'LIEUX', ya: 'contourAt' },
  head: `import { noise, fbm, hash, clamp, smooth, mix } from './noise.js';
import { contourAt } from './obstacles.js';
`, foot: `\nexport { Track, blur, STEP };\n` });
lift({ out: G + 'src/sim/bike.js', parts: [['m', 25111, 25618], 'const Mx = (r) => r.map((e, t) => r[Math.min(r.length - 1, t + 1)] - r[Math.max(0, t - 1)]);'],
  table: { ...N, Di: 'GRAVITY', Po: 'TICK', _s: 'HALF', $u: 'SPRING', wf: 'Bike', Ze: 'BIKE', Zf: 'ASSIST', vx: 'BODY', xx: 'overlap', Mx: 'slopeOf' },
  head: `import { clamp, smooth, damp, wrapAngle } from './noise.js';
import { BODY, overlap } from './obstacles.js';
import { BIKE, ASSIST } from './tune.js';
`, foot: `\nexport { Bike, TICK };\n` });
