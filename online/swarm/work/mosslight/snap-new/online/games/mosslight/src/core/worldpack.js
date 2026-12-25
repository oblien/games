// The island as the players changed it: packed for the network and for the save, checked when it is read.
// 330 blocks need 5,280 bytes as numbers and 1,320 as text. That difference is where the festival lives.
import { empty, valid } from '../rules/island.js';
import { countyValid } from '../rules/drive.js';

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const CODE = Object.fromEntries([...ABC].map((c, i) => [c, i]));

/** [x, z, height, material] rows to 4 characters each. */
export function packBlocks(blocks) {
  let out = '';
  for (const [x, z, h, k] of blocks) {
    let n = (((x + 195) * 391 + (z + 195)) * 7 + h) * 4 + k, s = '';
    for (let i = 0; i < 4; i++) {
      s = ABC[n % 64] + s;
      n = Math.floor(n / 64);
    }
    out += s;
  }
  return out;
}
/** Damaged text gives an empty list. */
export function unpackBlocks(text) {
  const out = [];
  if (typeof text !== 'string' || text.length % 4 || text.length > 330 * 4) return out;
  for (let i = 0; i < text.length; i += 4) {
    let n = 0;
    for (let k = 0; k < 4; k++) n = n * 64 + (CODE[text[i + k]] ?? NaN);
    if (!(n < 391 * 391 * 28)) return [];
    const type = n % 4;
    n = (n - type) / 4;
    const h = n % 7;
    n = (n - h) / 7;
    const z = n % 391;
    out.push([(n - z) / 391 - 195, z - 195, h, type]);
  }
  return out;
}

export const goodWorld = (w) => !!w && valid(w) && countyValid(w);
export const packWorld = ({ blocks, ...rest }) => ({ ...rest, blocks: packBlocks(blocks) });

/**
 * Any save to a valid world. Knows the packed form and the raw one that Mosslight stored before the festival.
 * Old saves carry wall-clock times for fires and dragon wounds. The new clock starts at zero, so those are dropped.
 */
export function readWorld(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty();
  const old = Array.isArray(raw.blocks);
  const { burns, wounds, ...rest } = raw;
  const world = old ? { ...rest, blocks: raw.blocks } : { ...raw, blocks: unpackBlocks(raw.blocks) };
  return goodWorld(world) ? world : empty();
}

/** Shared keys: a placed block does not resend the rest, a picked shard does not resend the blocks. */
export const shareWorld = (w) => {
  const { blocks, ...isle } = w;
  return { blocks: packBlocks(blocks), isle };
};
/** Client side: keeps the same array while the text is the same, so views can compare by identity. */
export function createWorldReader() {
  let text, blocks = [], isle, world = empty();
  return (shared) => {
    if (shared.blocks === text && shared.isle === isle) return world;
    if (shared.blocks !== text) blocks = unpackBlocks((text = shared.blocks));
    isle = shared.isle;
    return (world = { ...empty(), ...isle, blocks });
  };
}
