// What engine.frame() draws. Frozen contract, types only. All places are WORLD metres (view/space.js), all angles radians unless noted.
/**
 * @typedef {object} Scene
 * @property {import('../engine/lens.js').Camera} cam
 * @property {number} dusk            0 afternoon .. 1 floodlit evening
 * @property {ReturnType<import('../cast/buffers.js').createCast>} cast
 * @property {{x:number,y:number,z:number,r:number,ax:number,ay:number}|null} ball   y = centre of the ball, r = drawn radius, ax ay = rolled angles
 * @property {number} [me]            body slot with the golden outline, -1 for none
 * @property {{x:number,z:number,sx?:number,sz?:number,hot?:number}|null} target   the drop ring in the original's brush. sx, sz: where the ball comes from, hot 0..1 turns it fat and gold
 * @property {Ring[]} rings           up to 8 more ink rings, most important first
 * @property {{x:number,z:number,y:number,yaw:number}[]} boots   up to 16 boots: contact shadows and bent grass
 * @property {{side:-1|1,y:number,z:number,age:number,depth:number}|null} net   ball in the net: side -1 or +1 of the pitch frame, height y, z across the goal
 *   in the pitch frame (space.toPitch), age in seconds, depth of the bulge in metres (0.9 for a hard shot, fade it to 0 over 1.5 s)
 * @property {number} [cheer]         seconds since the painted spectators began to jump and wave (they stop after 1.6 s), -1 or missing = calm
 * @property {{left:number,right:number,wobble?:number,wobbleSide?:-1|1}} goals   goal at -length / +length visible 0 or 1, wobble in metres per metre of height
 * @property {number} [near]          near plane in metres, 2 by default. The freeze cameras need 0.3
 * @property {{x:number,y:number,z:number}[]} [places]   bodies as points, only the null engine reads it
 */
/**
 * @typedef {object} Ring
 * @property {number} x @property {number} z @property {number} r   radius in metres
 * @property {1|2|3|4} kind           1 yellow, 2 teal, 3 orange, 4 chalk white
 * @property {number} [arc]           0 closed ring, else the part 0..1 that is drawn
 * @property {number} [dx] @property {number} [dz]   direction of the brush stroke, unit vector
 * @property {number} [rush]          0..1 speed streaks
 * @property {boolean} [plain]        thin even line without brush marks
 * @property {number} [alpha]
 */
export const RING = { yellow: 1, teal: 2, orange: 3, chalk: 4 };
