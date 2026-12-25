// A furnished world of your own to change: rules and client each move props around in their copy of the space.
import { createSpace } from './space.js';
import { dress } from './dress.js';

const memo = [];
/** Same result as buildRound in dress.js, but the slow part is done once per device. The host needs it twice: rules and client. */
export function furnished(world, seed, open) {
  const key = world.id + ':' + seed + ':' + open.map(Number).join('');
  let row = memo.find((m) => m.key === key && m.world === world);
  if (!row) {
    const { props, space } = dress(world.layout, seed, open);
    row = { key, world, props };
    memo.unshift(row);
    if (memo.length > 4) memo.pop();
    return { key, world, open, seed, props, space };
  }
  const space = createSpace(world.layout, open);
  for (const p of row.props) space.put(p.id, p.kind, p.x, p.y, p.z, p.yaw);
  return { key, world, open, seed, props: row.props, space };
}
