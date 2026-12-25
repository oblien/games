// The modes. Each one is an object with the same few functions, so net/game.js does not know any rules. Frozen interface.
import { street } from './street.js';
import { heads } from './heads.js';
import { keepup } from './keepup.js';

/**
 * @typedef {object} Mode
 * @property {string} id
 * @property {(W: import('../world.js').World, setup: { length:number, bots:string, tally:[number,number] }) => void} start   kids and keepers already stand in the world. Fill W.mode with plain JSON
 * @property {(W: import('../world.js').World, dt:number) => void} step      once per tick. Calls stepWorld(W, dt) itself (or moves the kids on its own, like keepup)
 * @property {(W: import('../world.js').World, k: import('../world.js').WorldKid, name:string, data:object) => boolean} press   true: handled here, false: the football rules of world.js take it
 * @property {(W: import('../world.js').World) => object|null} extra         SharedPlay.extra
 * @property {(W: import('../world.js').World) => Results|null} over         results once the round is finished
 * @property {(W: import('../world.js').World, k: import('../world.js').WorldKid) => void} [join]    somebody entered a running round
 * @property {(W: import('../world.js').World, k: import('../world.js').WorldKid) => void} [leave]
 */
/** @typedef {{ title:string, win:number, score:[number,number], rows:{i:number, side:number, style:number, points:number, goals:number, [key:string]:any}[], awards:{i:number,id:string,title:string,text:string}[] }} Results   win: side, or seat index in modes without teams, -1 for a draw */
export const MODES = { street, heads, keepup };
