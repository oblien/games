// What the controls hand to the presenter every frame. Frozen contract, types only.
/**
 * @typedef {object} Intent
 * @property {number} x @property {number} y      stick on the SCREEN: x right, y down, length 0..1
 * @property {{ kick:boolean, pass:boolean, flick:boolean, burst:boolean }} held
 * @property {{ name:'kick'|'pass'|'flick'|'burst', t:number }[]} pressed    t: performance.now() of the finger
 * @property {{ name:'kick'|'pass', c:number }[]} released                   c: seconds held
 * @property {'touch'|'keys'|'pad'} source        PRESS lag of data.js
 * @property {number|null} pick                   freeze: option o that was tapped or pressed in this frame (0, 1 as sim sides, 2)
 * @property {number|null} bubble                 index in BUBBLES
 */
export const idleIntent = () => ({ x: 0, y: 0, held: { kick: false, pass: false, flick: false, burst: false }, pressed: [], released: [], source: 'keys', pick: null, bubble: null });
