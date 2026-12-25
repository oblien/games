// Colours and materials that all moving things share.
import { VILLAGES, SASHES, HEROES } from '../../sim/data.js';
import { hex, clamp } from './pose.js';

/** Material numbers of the engine (docs/PLAN.md 5) under readable names */
export const M = { stone: 0, wood: 1, iron: 2, brass: 3, cloth: 4, paint: 7, glow: 8, fire: 9, skin: 11, tiles: 12, flag: 15, leather: 19, hair: 20, embers: 21 };
/** Grey = "take the colour of the team or the sash", see dyed() in rig.js */
export const DYE = 0x808080, DYE_DARK = 0x5e5e5e, DYE_LIGHT = 0xa4a4a4;
export const C = {
  straw: 0xf0c64e, strawDark: 0xc9952f, sack: 0xdcb98a, rope: 0x8d6b3f, wood: 0x8a5a32, woodDark: 0x5d3b22, iron: 0x59626c, ironLight: 0x9aa6b2, brass: 0xd89c36,
  dark: 0x241a18, cream: 0xf6ead0, pumpkin: 0xf08228, pumpkinDark: 0xc85a18, carrot: 0xf07f2a, skin: 0xe9b58a, wool: 0xf7f1e2, face: 0x3a3238, gold: 0xffc23c, red: 0xd2402a, green: 0x5f8f3a, crow: 0x23222c,
};
/** Colour of a village, a little brighter than in the menus because the light of the valley darkens it */
export const TEAM = [0xe04a30, 0x2ba3b4];
/** The straw army of the Campaign belongs to nobody */
export const CROWS = 0x7a5a9c;
export const SASH = SASHES.map(hex);
export const HERO = HEROES.map((h) => hex(h.color));
export const team = (side) => TEAM[side] ?? CROWS;
/** Straw wears the colour of the village that sent it */
export const sender = (b, side) => (b.duel ? TEAM[1 - side] : CROWS);
export const teamName = (side) => VILLAGES[side]?.name ?? '';
export { clamp };
