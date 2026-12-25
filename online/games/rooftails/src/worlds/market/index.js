// Lantern Market, world 1. A rainy neon night on six linked rooftops.
import { MeshBuilder } from '../../kit/mesh.js';
import { definePack } from '../pack.js';
import layout from './layout.js';
import look from './look.js';
import theme from './theme.js';
import * as big from './props-big.js';
import * as small from './props-small.js';
import { FIXTURES, buildMoving, buildScene, buildShutter } from './scene.js';

/** Far versions: fewer sides than the builder's own half, and no lids on bars */
function thin(m) {
  const { rod } = MeshBuilder.prototype;
  m.sides = (n) => Math.max(5, Math.round(n * 0.42));
  m.rod = (a, b, r, color, o) => rod.call(m, a, b, r * 1.1, color, { ...o, ends: false });
}
const props = Object.fromEntries(Object.entries({ ...small, ...big }).map(([kind, build]) => [kind, (m, color, detail) => {
  if (detail) thin(m);
  build(m, color);
}]));

export default definePack({ id: 'market', title: 'Lantern Market', layout, look, theme, props, fixtures: FIXTURES, scene: buildScene, shutter: buildShutter, moving: buildMoving });
